import React, { useState } from 'react';
import { TextInput, TextInputChangeEvent, View } from 'react-native';
import SvgIcons from '../SvgIcons/SvgIcons';
import { CUSTOM_ICON_REF } from '../SvgIcons/IconRef';
import { CameraCapturedPicture } from 'expo-camera';
import CustomButton from '../CustomButton';
import CameraOverlay from '../CameraOverlay';

interface SearchBarProps {
  svgIconCommonStyles?: any;
  baseStyle?: any;
  handleSearch?: (event: TextInputChangeEvent) => void;
  onCameraPress?: () => void;
  onPhotoCapture?: (photo: CameraCapturedPicture) => void;
}

function SearchBar(props: SearchBarProps) {
  const {
    svgIconCommonStyles,
    baseStyle,
    handleSearch,
    onCameraPress,
    onPhotoCapture,
  } = props;
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const handleCameraPress = () => {
    if (onCameraPress) {
      onCameraPress();
    } else {
      setIsCameraOpen(true);
    }
  };

  const handlePhotoCaptured = (photo: CameraCapturedPicture) => {
    if (onPhotoCapture) {
      onPhotoCapture(photo);
    } else {
      console.log('Product search photo captured:', photo.uri);
    }
  };

  return (
    <>
      <View style={baseStyle}>
        <SvgIcons
          name={CUSTOM_ICON_REF.SearchSquareIcon}
          baseStyle={{ ...svgIconCommonStyles, marginLeft: 6 }}
        />
        <TextInput
          onChange={handleSearch}
          style={{ width: 200, marginLeft: 10 }}
          placeholder='Пошук товару...'
        />
        <CustomButton
          onPress={handleCameraPress}
          customStyles={{
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            borderWidth: 0,
            height: 'auto',
            padding: 0,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <SvgIcons
            name={CUSTOM_ICON_REF.CameraIcon}
            baseStyle={{ ...svgIconCommonStyles, marginRight: 6 }}
          />
        </CustomButton>
      </View>

      <CameraOverlay
        visible={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handlePhotoCaptured}
      />
    </>
  );
}

export default SearchBar;
